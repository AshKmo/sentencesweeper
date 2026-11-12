/*
  AccountForm.jsx
  Provides a SentenceSweeper-themed login/signup form with validation from RuleValidatorForm.jsx
  This then accesses the API functions to request the backend to log the user in or create a new account
*/

import {
  Card,
  CardContent,
  Typography,
  Box,
  OutlinedInput,
  Link,
  Stack,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import Logo from "../components/Logo";
import {
  RuleValidatorForm,
  RuleValidatorFormField,
  RuleValidatorFormServerResponse,
  RuleValidatorFormSubmitButton,
} from "../components/RuleValidatorForm";
import PasswordInput from "../components/PasswordInput";
import { Login } from "@mui/icons-material";
import { useState, useContext } from "react";
import { APIContext, APIError } from "../hooks/apiContext";

const DISABLE_VALIDATION = (process.env.DISABLE_VALIDATION ?? "false") == "true";

// define the labels and validation rules for each field
const FIELDS = {
  username: {
    initialValue: "",
    validationRules: [
      {
        label: "Between 3 and 32 characters long",
        message: "Must be 3 to 32 characters long",
        test: (v) => 3 <= v.length && v.length <= 32,
      },
      {
        label: "Contains only letters, numbers and underscores",
        message: "Must contain only letters, numbers and underscores",
        test: (v) => /^\w+$/.test(v),
      },
    ],
  },

  // make an attacker work harder to discover valid usernames
  usernameNonRevealing: {
    initialValue: "",
    validationRules: [
      {
        label: "Between 3 and 32 characters long",
        message: "Must be 3 to 32 characters long",
        test: (v) => 3 <= v.length && v.length <= 32,
      },
    ],
  },

  email: {
    initialValue: "",
    validationRules: [
      {
        label: "Valid email address",
        message: "Must be a valid email address",
        test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      },
      {
        label: "Between 1 and 254 characters long",
        message: "Must be 1 to 254 characters long",
        test: (v) => 1 <= v.length && v.length <= 254,
      },
    ],
  },

  password: {
    initialValue: "",
    validationRules: [
      {
        label: "Between 6 and 50 characters long",
        message: "Must be 6 to 50 characters long",
        test: (v) => 6 <= v.length && v.length <= 50,
      },
    ],
  },

  confirmPassword: {
    initialValue: "",
    validationRules: [
      {
        label: "Matches password",
        message: "Must match password",
        test: (v, values) => v == values.password,
      },
    ],
  },
};

// show either the sign-up form or the submit form depending on what the user has selected
export default function AccountForm({signupHandler, loginHandler, signUp}) {
  return (
    signUp ? (
        <SignUpForm submitHandler={signupHandler} />
      ) : (
        <LoginForm submitHandler={loginHandler} />
      )
  );
}

// the signup form, containing the full set of fields
function SignUpForm({submitHandler}) {
  return (
    <RuleValidatorForm
    fields={(({ username, email, password, confirmPassword }) => ({ username, email, password, confirmPassword }))(FIELDS)}
    submitHandler={async values => {
      return await submitHandler(values.username, values.email, values.password)
    }}
    >
      <Stack spacing={3}>
        <RuleValidatorFormField
          name="username"
          label="Username"
          hint="An arbitrary username"
          required
          inputConstructor={(inputProps) => <OutlinedInput {...inputProps} />}
        />

        <RuleValidatorFormField
          name="email"
          label="Email address"
          hint="Your email address"
          required
          inputConstructor={(inputProps) => <OutlinedInput {...inputProps} />}
        />

        <RuleValidatorFormField
          name="password"
          label="Password"
          hint="An arbitrary password"
          required
          inputConstructor={(inputProps) => <PasswordInput {...inputProps} />}
        />

        <RuleValidatorFormField
          name="confirmPassword"
          label="Confirm password"
          hint="Enter your password again"
          required
          inputConstructor={(inputProps) => <PasswordInput {...inputProps} />}
        />

        <RuleValidatorFormSubmitButton>Sign Up</RuleValidatorFormSubmitButton>

        <RuleValidatorFormServerResponse />
      </Stack>
    </RuleValidatorForm>
  );
}

// the logon form, containing only the username and password fields
function LoginForm({submitHandler}) {
  return (
    <RuleValidatorForm
      fields={(({ usernameNonRevealing, password }) => ({ usernameNonRevealing, password }))(FIELDS)}
      submitHandler={async values => {
        return await submitHandler(values.usernameNonRevealing, values.password)
      }}
    >
      <Stack spacing={3}>
        <RuleValidatorFormField
          name="usernameNonRevealing"
          label="Username"
          hint="Your username"
          required
          inputConstructor={(inputProps) => <OutlinedInput {...inputProps} />}
        />

        <RuleValidatorFormField
          name="password"
          label="Password"
          hint="Your password"
          required
          inputConstructor={(inputProps) => <PasswordInput {...inputProps} />}
        />

        <RuleValidatorFormSubmitButton>Sign In</RuleValidatorFormSubmitButton>

        <RuleValidatorFormServerResponse />
      </Stack>
    </RuleValidatorForm>
  );
}
