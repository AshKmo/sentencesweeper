import { useState } from "react";
import { createPortal } from "react-dom";
import { Snackbar } from "@mui/material";

import { SnackbarContext } from "../hooks/snackbarContext";

// a snackbar context that can be used to imperatively show snackbar notifications when events occur
export default function SnackbarProvider({ children }) {
  const [snackbarData, setSnackbarData] = useState({});

  // when a snackbar is shown, create an entry for it in the snackbarData dictionary, which gets reflected in the UI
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

  // function to remove a Snackbar once it has been shown and dismissed, returnning a new dictionary without that Snackbar in it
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