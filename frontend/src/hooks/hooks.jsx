import useMediaQuery from "@mui/material/useMediaQuery";

export function useIsMobile() {
    return !useMediaQuery("(min-width:700px)")
}