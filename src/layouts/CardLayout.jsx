import { CardHeader, Container, Card ,CardContent} from '@mui/material';
import BackButton from "../components/Buttons/BackButton";

export default function CardLayout ({title,children,backLink}){
    return(
        <Container>
            <Card>
               <CardHeader title={<BackButton text={title} variant="h6" link={backLink} />} />
                <CardContent>
                    {children}
                </CardContent>
            </Card>
        </Container>
    )
}