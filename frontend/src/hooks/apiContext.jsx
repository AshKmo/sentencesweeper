import { createContext, useContext } from "react";

export class APIError extends Error {
    constructor(message, status = 0, detail) {
        super(message);

        this.name = "APIError";
        this.status = status;
        this.detail = detail;
    }

    get isOffline() {
        return this.status === 0;
    }

    get formErrors() {
        if (this.status === 422 && Array.isArray(this.detail)) {
            if (this.detail.length === 1 && this.detail[0].loc.at(-1) === "body") {
                return {generalError: `An unexpected error occurred. Please report this to the SentenceSweeper developers: ${this.detail[0].msg}`};
            } else {
                const errors = {};

                for (const error of this.detail) {
                    const field = error.loc?.at(-1);

                    if (field) {
                        errors[field] = error.msg;
                    }
                }

                return {
                    fieldErrors: errors
                }
            }
        }

      return {generalError: this.detail ?? this.message};
    }
}

export const APIContext = createContext(null);

export function useAPIContext() {
    return useContext(APIContext);
}