import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle
} from "@mui/material";
import React from 'react';
import { Loader } from './CustomLoader';



const ViewModalWrapper = ({ show, loading, pageTitle, onHide, children }) => {
    return (
        <Dialog maxWidth="md" fullWidth={true} open={show} onClose={onHide}>
            <DialogTitle as="h2">{pageTitle || "View"}</DialogTitle>
            {loading
                ? <Loader />
                : <DialogContent dividers>
                    {children}
                    <DialogActions>
                        <Button
                            variant="outlined"
                            onClick={() => onHide()}
                            type="submit"
                        >
                            Close
                        </Button>
                    </DialogActions>
                </DialogContent>
            }
        </Dialog>
    )
}

export default ViewModalWrapper