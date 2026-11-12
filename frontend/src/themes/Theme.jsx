import { createTheme } from "@mui/material";

// the global theme to be used throughout the interface
// this specifies the colors, fonts, and default styling for each MUI component
const themeOptions = {
    palette: {
        mode: 'dark',
        background: {
            //default: '#e3e2e2',
            //paper: 'rgb(242, 241, 241)',
            default: '#1d1c1c',
            paper: '#1d1c1c',
        },
        primary: {
            main: '#f5b048'
        },
        secondary: {
            main: '#2ce0e0'
        }
    },
    typography: {
        fontFamily: 'Arial'
    },
    components: {
        MuiTextField: {
            defaultProps: {
                color: "primary"
            }
        },

        MuiStack: {
            defaultProps: {
                spacing: 2
            }
        }
    }
};

export const theme = createTheme(themeOptions);

// light theme settings - only for future expansion
/*
const themeOptions = {
    palette: {
        mode: 'light',
        background: {
            default: '#e3e2e2',
            paper: 'rgb(242, 241, 241)'
        },
        primary: {
            main: '#c5560c'
        },
        secondary: {
            main: '#3aa9f3'
        }
    },
    typography: {
        fontFamily: 'Arial'
    }
};
*/