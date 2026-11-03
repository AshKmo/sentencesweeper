import { useState } from "react";
import { createPortal } from "react-dom";
import { Snackbar } from "@mui/material";

import { SnackbarContext } from "../hooks/snackbarContext";

export default function SnackbarProvider({ children }) {
  const [snackbarData, setSnackbarData] = useState({});

  function showSnackbar({message, content, autoHideDuration = 3000}) {
    const id = Math.random();

    setSnackbarData({
      ...snackbarData,
      [id]: {
        id,
        message,
        content,
        autoHideDuration
      }
    });
  }

  function removeSnackbar(id) {
    setSnackbarData((({[id]: _, ...newSnackbarData}) => newSnackbarData)(snackbarData));
  }

  const contextValues = {
    showSnackbar,
  };

  return (
    <SnackbarContext value={contextValues}>
      {children}
      {createPortal(
        <>
          {Object.values(snackbarData).map(sb => (
            <Snackbar
              open={true}
              autoHideDuration={sb.autoHideDuration}
              onClose={() => removeSnackbar(sb.id)}
              message={sb.message}
              key={sb.id}
            >{sb.content}</Snackbar>
          ))}
        </>,
        document.body,
      )}
    </SnackbarContext>
  );
}