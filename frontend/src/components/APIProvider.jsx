import { createContext, useContext, useEffect, useState, useRef } from "react";
import { Alert } from "@mui/material";

import { SnackbarContext } from "../hooks/snackbarContext";
import { APIContext, APIError } from "../hooks/apiContext";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8000";

const SESSION_LOCALSTORAGE_KEY = "ss_session";

export function APIProvider({children}) {
    const { showSnackbar } = useContext(SnackbarContext);

    const [session, setSession] = useState(() => {
        try {
            const storedSession = JSON.parse(sessionStorage.getItem(SESSION_LOCALSTORAGE_KEY));

            if (storedSession.exp > Date.now()) {
                return storedSession;
            }
        } catch {}

        return null
    });

    const sessionRef = useRef(session);

    useEffect(() => {
        try {
            if (session) {
                sessionStorage.setItem(SESSION_LOCALSTORAGE_KEY, JSON.stringify(session));
            } else {
                sessionStorage.removeItem(SESSION_LOCALSTORAGE_KEY);
            }
        } catch {}

        sessionRef.current = session;
    }, [session]);

    async function apiRequest(path, { method = "GET", body, timeout = 3000, authenticate = true, signal, headers = {} }) {
        const url = `${API_BASE_URL}${path}`;

        let response;

        try {
            response = await fetch(url, {
                method,
                signal: AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(timeout)]),
                headers: {
                    ...(authenticate ? { "Authorization": `Bearer ${session.token}` } : {}),
                    ...headers
                },
                body: !body || body instanceof FormData ? body : JSON.stringify(body)
            });
        } catch (error) {
            if (signal?.aborted) throw error;

            if (error.name === "TimeoutError") {
                throw new APIError(`Request took too long; waited ${timeout} ms`);
            }

            console.error(error);

            throw new APIError("Backend could not be reached; is it running?");
        }

        const isJSON = response.headers.get("content-type")?.includes("application/json")

        const stringData = response.status === 204 ? "" : await response.text();

        const data = response.status === 204 ? null : isJSON ? JSON.parse(stringData) : stringData;

        if (!response.ok) {
            if (response.status === 401 && session && session.token === sessionRef.current.token) {
                logout("your token has expired");
            }

            throw new APIError(`Error from backend: ${stringData}`, response.status, isJSON ? data?.detail : data);
        }

        return data;
    }

    async function login(username, password) {
        const form = new FormData();

        form.append("username", username);
        form.append("password", password);

        const response = await apiRequest("/token", {
            method: "POST",
            body: form,
            authenticate: false
        });

        const jwtFields = JSON.parse(atob(response.access_token.split(".")[1]));

        setSession({
            token: response.access_token,
            exp: jwtFields.exp,
            username: jwtFields.sub
        });

        showSnackbar({
            content:
            <Alert
            severity="success"
            >
                Welcome back, {jwtFields.sub}!
            </Alert>
        });
    }

    function logout(reason) {
        setSession(null);

        showSnackbar({
            content:
            <Alert
            severity="warning"
            >
                You have been logged out{reason ? `; ${reason}` : ""}.
            </Alert>
        })
    }

    async function signUp(username, email, password) {
        const response = await apiRequest("/createuser", {
            method: "POST",
            body: {
                username,
                email,
                password
            },
            authenticate: false
        });
    }

    const contextValues = {
        apiRequest,
        login,
        signUp
    };

    return <APIContext value={contextValues}>{children}</APIContext>
}