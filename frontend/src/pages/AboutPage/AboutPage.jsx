import { Link } from '@mui/material';
import {
    Typography,
    Stack,
    Card,
    CardContent
} from "@mui/material";

// a simple "About" page showing a brief overview of the website
export default function AboutPage() {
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
        </Stack>
    )
}