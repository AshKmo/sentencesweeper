import { Link } from '@mui/material';
import {
    Typography,
    Stack,
    Card,
    CardContent,
    Button,
    Box
} from "@mui/material";
import { useState } from "react";
import { useAPIContext } from '../../hooks/apiContext';

// a simple "About" page showing a brief overview of the website
export default function AboutPage() {
    const [crash, setCrash] = useState(false);

    const [failResult, setFailResult] = useState(null);

    const api = useAPIContext();

    return (
        <Stack>
            <Typography variant="h4">About SentenceSweeper</Typography>

            <Card>
                <CardContent>
                    <Stack>
                        <Typography>SentenceSweeper is the latest in AI-generated content detection technology. Our advanced AI models process text with near-instant efficiency, whilst a clean and practical interface allows you to select the parameters that suit your individual use case.</Typography>

                        <Typography>This site was developed by Ashley Kollmorgen and Lawrence Ng using React and FastAPI, as well as various libraries and pieces of existing code referenced in the README.</Typography>
                    </Stack>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Stack>
                        <Typography variant="h5">Error boundaries</Typography>
                        <Typography>One feature of this site that is not seen elsewhere is the use of error boundaries to provide a fallback page if something fails to render. This is applied across all pages on the site. To test it out for yourself, click the button below to show an erroneous component.</Typography>

                        <Box>
                            {crash && <>{undefined.thisWontWork}</>}
                            <Button variant="contained" onClick={() => setCrash(true)}>Crash</Button>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>
        </Stack>
    )
}