import { Box, CardContent, CardHeader, Grid, TextField } from "@mui/material";
import React, { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import CardLayout from "../../layouts/CardLayout";
import { Form, FormikProvider, useFormik } from "formik";
import FieldErrorMessage from "../../components/FieldErrorMessage";
import SaveButton from "../../components/SaveButton";
import languageService from "../../services/languageService";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import errorHandler from "../../utils/errorHandler";
import { languagemanagerSchema } from "../../utils/Schema";

const AddEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = React.useState(null);

  const formik = useFormik({
    initialValues: {
      name: "",
      language_type: "",
    },
    validationSchema: languagemanagerSchema,

    onSubmit: async (values, { setSubmitting }) => {
      
      try {
        let res;
        if (id) {
          res = await languageService.update(id, {
            language_type: values.language_type,
            name: values.name,
          });
        } else {
          res = await languageService.add({
            language_type: values.language_type,
            name: values.name,
          });
        }

        toast.success(res?.data?.message);
        navigate("/language");
      } catch (error) {
        errorHandler(error);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const { values, errors, touched, handleSubmit, getFieldProps, resetForm } =
    formik;

  useEffect(() => {
    if (id) {
      const fetchData = async () => {
        try {
          const response = await languageService.getOnebyid({ id });
          const resData = response?.data?.data;
          resetForm({
            values: {
              name: resData?.name || "",
              language_type: resData?.language_type || "",
            },
          });
          setData(resData);
        } catch (error) {
          errorHandler(error);
        }
      };

      fetchData();
    } else {
      resetForm({
        values: {
          name: "",
          language_type: "",
        },
      });
      setData(null);
    }
  }, [id, resetForm]);

  return (
    <Box>
      <Helmet>
        <title>{id ? "Edit " : "Add "}Language</title>
      </Helmet>
      <CardLayout>
        <CardHeader title={`${id ? "Edit" : "Add"} Language`} />
        <CardContent>
          <FormikProvider value={formik}>
            <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Language Type"
                    name="language_type"
                    required
                    value={values.language_type}
                    onChange={(e) => {
                      const input = e.target.value;
                      const valid = /^[A-Za-z]*$/.test(input); 
                      if (valid && input.length <= 6) {
                        formik.setFieldValue("language_type", input);
                      }
                    }}
                    error={Boolean(
                      touched.language_type && errors.language_type
                    )}
                  />
                  <FieldErrorMessage formik={formik} name="language_type" />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Name"
                    name="name"
                    required
                    value={values.name}
                    onChange={(e) => {
                      const input = e.target.value;
                      const valid = /^[A-Za-z]*$/.test(input); 
                      if (valid && input.length <= 12) {
                        formik.setFieldValue("name", input);
                      }
                    }}
                    error={Boolean(touched.name && errors.name)}
                  />
                  <FieldErrorMessage formik={formik} name="name" />
                </Grid>
              </Grid>

              <SaveButton loading={formik.isSubmitting} id={id} />
            </Form>
          </FormikProvider>
        </CardContent>
      </CardLayout>
    </Box>
  );
};

export default AddEdit;
