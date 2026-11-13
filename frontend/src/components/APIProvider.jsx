/*
    APIProvider provides a central context that allows components to interact with the API.
    Any component can access the API by importing useAPIContext from hooks/apiContext.jsx.
    This context abstracts away the authentication logic and the actual `fetch` requests and provides a few simple functions for use in components.

    This logic was inspired by the Week 8 React Showcase code by Ricky Dong
    https://swinburne.instructure.com/courses/77371/pages/week-8
*/

import { createContext, useContext, useEffect, useState, useRef } from "react";
import { Alert } from "@mui/material";

import { SnackbarContext } from "../hooks/snackbarContext";
import { APIContext, APIError } from "../hooks/apiContext";

import { delay } from "../helpers/delay";
import { UNSAFE_createClientRoutesWithHMRRevalidationOptOut } from "react-router-dom";

// since the FastAPI backend responds very quickly in some cases, we won't be able to test the "Loading" UI states unless we introduce an additional delay
const API_DEMO_DELAY = 1000;

// retrieve the backend's base URL from the dotenv, or use the default locahost:8000
const REACT_APP_API_BASE_URL = process.env.REACT_APP_API_BASE_URL ?? "http://localhost:8000";

// the name of the localstorage entry to store the session data in
const SESSION_LOCALSTORAGE_LOCATION = "ss_session";

// a small class to store the details of a session
export class Session {
    constructor(token, exp, username) {
        this.token = token;
        this.exp = exp;
        this.username = username;
    }
}

// the APIProvider component provides a context that can be accessed with useAPIContext()
export function APIProvider({children}) {
    const { showSnackbar } = useContext(SnackbarContext);

    // obtain the persistent session data if it exists
    const [session, setSession] = useState(() => {
        let storedSession;

        try {
            storedSession = JSON.parse(sessionStorage.getItem(SESSION_LOCALSTORAGE_LOCATION));
        } catch {}

        if (storedSession) {
            if (storedSession.exp > Date.now()) {
                return storedSession;
            }
        }

        return null
    });

    const sessionRef = useRef(session);

    // when a session is established, store it persistently in session data
    useEffect(() => {
        try {
            if (session) {
                sessionStorage.setItem(SESSION_LOCALSTORAGE_LOCATION, JSON.stringify(session));
            } else {
                sessionStorage.removeItem(SESSION_LOCALSTORAGE_LOCATION);
            }
        } catch {}

        sessionRef.current = session;
    }, [session]);

    // function to encapsulate sending a direct API request to the backend
    // accepts parameters for timeout, whether to use authentication, a signal for aborting the request, and custom header data
    async function apiRequest(path, { method = "GET", body, timeout = 3000, authenticate = true, signal, headers = {} }) {
        const url = `${REACT_APP_API_BASE_URL}${path}`;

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
                        // authentication header containing the session JWT
                        ...(authenticate ? { "Authorization": `Bearer ${session.token}` } : {}),
                        ...headers
                    },
                    // send the body itself if it is form data, otherwise use JSON
                    body: !body || isForm ? body : JSON.stringify(body)
                }),

                // since the FastAPI backend responds very quickly in some cases, we won't be able to test the "Loading" UI states unless we introduce an additional delay
                delay(API_DEMO_DELAY)
            ]))[0];
        } catch (error) {
            if (signal?.aborted) throw error;

            // complain to the caller if there were connection errors or the backend took too long to respond

            if (error.name === "TimeoutError") {
                throw new APIError(`Request took too long; waited ${timeout} ms`);
            }

            if (error.name === "NetworkError" || error.name === "TypeError") {
                throw new APIError("Backend could not be reached; is it running?");
            }
        }

        // we should usually be receiving a JSON response, but we will handle text data in case an error is ever thrown in that format

        const isJSON = response.headers.get("content-type")?.includes("application/json");

        // 204 statuses do not need data parsing; by definition they contain no content
        const stringData = response.status === 204 ? "" : await response.text();
        const data = response.status === 204 ? null : isJSON ? JSON.parse(stringData) : stringData;

        if (!response.ok) {
            if (response.status === 500) {
                throw new APIError("The server encountered a critical error. Please report this to the developers.");
            }

            if (response.status === 401 && session && session.token === sessionRef.current.token) {
                logout("your token has expired");
            }

            throw new APIError(`Error from the server: ${stringData}`, response.status, isJSON ? data?.detail : data);
        }

        return data;
    }

    // function to generate a session upon login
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

    // function to log the user out programmatically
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

    // function to make a prediction using the model
    async function predict(text) {
        return await apiRequest("/predict", {
            method: "POST",
            body: {
                text
            },
            authenticate: !!session
        });
    }

    // function to create a user account if the user used the signup form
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

    // function to retrieve a user's past sweeps and format them so they can be displayed easily in a table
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

    // function to retrieve the model's metadata and test results
    async function getModelMetrics() {
        const response = await apiRequest(`/modelmetrics`, {
            method: "GET",
            authenticate: false
        });

        return response;
    }

    // function to trigger a deliberate failure on the backend
    async function fail() {
        return await (await apiRequest(`/fail`, {
            method: "GET",
            authenticate: false
        })).text();
    }

    // pass all the component-facing functions down to the children without needing to prop-drill
    const contextValues = {
        apiRequest,
        login,
        logout,
        signUp,
        predict,
        getSweeps,
        getModelMetrics,
        session,
        fail
    };
    return <APIContext value={contextValues}>{children}</APIContext>
}