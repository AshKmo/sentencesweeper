import useMediaQuery from "@mui/material/useMediaQuery";

// a simple media query for returning whether the user has a mobile-phone-sized screen
// this is used for collapsing and expanding the sidebar in Layout.jsx
export function useIsMobile() {
    return !useMediaQuery("(min-width:700px)")
}