import { createContext, useContext, useEffect, useState, useRef } from "react";
import { Alert } from "@mui/material";

import { SnackbarContext } from "../hooks/snackbarContext";
import { APIContext, APIError } from "../hooks/apiContext";

import { delay } from "../helpers/delay";
import { UNSAFE_createClientRoutesWithHMRRevalidationOptOut } from "react-router-dom";

// since the FastAPI backend responds very quickly in some cases, we won't be able to test the "Loading" UI states unless we introduce an additional delay
const API_DEMO_DELAY = 1000;

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8000";

const SESSION_LOCALSTORAGE_KEY = "ss_session";

export class Session {
    constructor(token, exp, username) {
        this.token = token;
        this.exp = exp;
        this.username = username;
    }
}

export function APIProvider({children}) {
    const { showSnackbar } = useContext(SnackbarContext);

    const [session, setSession] = useState(() => {
        let storedSession;

        try {
            storedSession = JSON.parse(sessionStorage.getItem(SESSION_LOCALSTORAGE_KEY));
        } catch {}

        if (storedSession) {
            if (storedSession.exp > Date.now()) {
                return storedSession;
            }
        }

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

        const isForm = body instanceof FormData;

        try {
            response = (await Promise.all([
                fetch(url, {
                    method,
                    signal: AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(timeout)]),
                    headers: {
                        ...(!isForm ? {
                            "Content-Type": "application/json"
                        } : {}),
                        ...(authenticate ? { "Authorization": `Bearer ${session.token}` } : {}),
                        ...headers
                    },
                    body: !body || isForm ? body : JSON.stringify(body)
                }),

                // since the FastAPI backend responds very quickly in some cases, we won't be able to test the "Loading" UI states unless we introduce an additional delay
                delay(API_DEMO_DELAY)
            ]))[0];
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

        setSession(
            new Session(
                response.access_token,
                jwtFields.exp * 1000, // the backend returns the current time in seconds, but JavaScript uses milliseconds for Date.now()
                jwtFields.sub
            )
        );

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
        });
    }

    async function predict(text) {
        return await apiRequest("/predict", {
            method: "POST",
            body: {
                text
            },
            authenticate: !!session
        });

        // return await apiRequest(`/predict/${encodeURIComponent(text)}`, {
        //     method: "GET",
        //     authenticate: !!session
        // });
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

        showSnackbar({
            content:
            <Alert
            severity="success"
            >
                Account created successfully.
            </Alert>
        });
    }

    async function getSweeps() {
        const response = await apiRequest(`/sweeps/${session.username}`, {
            method: "GET",
            authenticate: true
        });

        return response.sweeps.map(sweep => ({
            date: new Date(sweep.date),
            text: sweep.text,
            ai_confidence: sweep.ai_confidence
        }));
    }

    async function getModelMetrics() {
        const response = await apiRequest(`/modelmetrics`, {
            method: "GET",
            authenticate: false
        });

        return response;
    }

    const contextValues = {
        apiRequest,
        login,
        logout,
        signUp,
        predict,
        getSweeps,
        session
    };

    return <APIContext value={contextValues}>{children}</APIContext>
}