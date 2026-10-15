import { createTheme } from "@mui/material";

export const theme = createTheme({
    palette: {
        primary: {
            main: '#d65200'
        },
        mode: 'dark',
        background: {
            default: '#262626',
            paper: '#2c2c2c'
        }
    },
    typography: {
        fontFamily: 'Georgia'
    }
});