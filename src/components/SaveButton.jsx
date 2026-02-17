import { LoadingButton } from "@mui/lab";
import { Button, Stack, useTheme } from "@mui/material";
import React from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";

const SaveButton = ({ loading, id, type, deleteData }) => {
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    //     <Stack
    //     spacing={2}
    //     mt={3}
    //     direction="row"
    //     alignItems="center"
    //     justifyContent="flex-end"
    // >
    //     <LoadingButton
    //         type="submit"
    //         variant="contained"
    //         loading={loading}
    //         startIcon={<Icon icon="fa-solid:save" />}
    //     >
    //         {id ? "Update" : "Add"}
    //     </LoadingButton>
    //     <Button
    //         type="button"
    //         variant="outlined"
    //         className='button-outlined'
    //         onClick={() => navigate(-1)}
    //     >
    //         Cancel
    //     </Button>
    // </Stack>

    <Stack
      spacing={2}
      direction="row"
      alignItems="center"
      justifyContent="flex-end"
      sx={{
        flexWrap: 'wrap',
        gap: 2,
      }}
    >
      <LoadingButton
        type="submit"
        size="large"
        sx={{
          backgroundColor: "#D78F03",
          color: "white",
          px: 3,
          py: 1.5,
          borderRadius: 2,
          fontWeight: 600,
          boxShadow: theme.shadows[2],
          "&:hover": {
            backgroundColor: "#B87300",
            boxShadow: theme.shadows[4],
            transform: "translateY(-1px)",
          },
          "&:disabled": {
            backgroundColor: theme.palette.grey[400],
            color: theme.palette.grey[600],
          },
          transition: "all 0.2s ease-in-out",
        }}
        variant="contained"
        loading={loading}
        startIcon={<Icon icon="fa-solid:save" />}
      >
        {id ? "Update" : "Add"}
      </LoadingButton>

      <Button
        type="button"
        size="large"
        variant="outlined"
        sx={{
          borderColor: theme.palette.divider,
          color: theme.palette.text.secondary,
          px: 3,
          py: 1.5,
          borderRadius: 2,
          fontWeight: 600,
          "&:hover": {
            borderColor: theme.palette.text.secondary,
            backgroundColor: theme.palette.action.hover,
          },
          transition: "all 0.2s ease-in-out",
        }}
        onClick={() => navigate(-1)}
      >
        Cancel
      </Button>

      {type === "delete" && (
        <Button
          size="large"
          variant="outlined"
          color="error"
          sx={{
            borderColor: theme.palette.error.main,
            color: theme.palette.error.main,
            px: 3,
            py: 1.5,
            borderRadius: 2,
            fontWeight: 600,
            "&:hover": {
              borderColor: theme.palette.error.dark,
              backgroundColor: theme.palette.error.lighter,
            },
            transition: "all 0.2s ease-in-out",
          }}
          onClick={() => deleteData(id)}
        >
          Delete User
        </Button>
      )}
    </Stack>
  );
};

export default SaveButton;
