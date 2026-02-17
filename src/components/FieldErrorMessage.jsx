import { FormHelperText } from '@mui/material';
import { getIn, useFormikContext } from 'formik';
import React from 'react';

const FieldErrorMessage = ({ formik: formikProp, name }) => {
  // Always call the hook
  const formikContext = useFormikContext();
  const formik = formikProp ?? formikContext;

  const error = getIn(formik.errors, name);
  const touched = getIn(formik.touched, name);

  if (!touched || !error) return null;

  const errorMessage = typeof error === 'string' ? error : null;

  return (
    <FormHelperText error={Boolean(errorMessage)} sx={{ marginLeft: '14px' }}>
      {errorMessage}
    </FormHelperText>
  );
};

export default FieldErrorMessage;
