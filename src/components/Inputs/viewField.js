import { DialogContentText, Grid, Typography } from '@mui/material'
import React from 'react'

const ViewField = ({ xs, md, title, value }) => {
    return (
        <Grid item xs={xs} md={md}>
            <Typography variant="subtitle1">{title}</Typography>
            <DialogContentText>
                {value}
            </DialogContentText>
        </Grid>
    )
}

export default ViewField