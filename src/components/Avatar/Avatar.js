<Grid item sm={12} md={12} >
    <Stack mb={2} spacing={3} alignItems="center" justifyContent="center">
        {img ? <Avatar alt="Super Admin Profile Picture" src={img} sx={{ width: 150, height: 150 }} /> : null}
        <Button
            variant="contained"
            component="label"
            startIcon={<Icon icon="uil:image-upload" />}
        >
            Change Image
            <input
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => {
                    handleChangeImg(e);
                    formik.setFieldValue("profilepic", e.target.files[0]);
                }}
            />
        </Button>
    </Stack>
</Grid> 