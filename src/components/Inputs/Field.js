import { FormControl, FormHelperText, TextField } from "@mui/material"
import { ErrorMessage, useField } from "formik";

const CustomTextField = ({ type, name, label, placeholder , disable}) => {
    const [{ value, onChange, onBlur }, { error, touched }] = useField(name);

    return (
        <FormControl fullWidth error={Boolean(touched && error)}>
            <TextField
                type={type}
                name={name}
                label={label}
                placeholder={placeholder}
                value={value || ''}
                onChange={onChange}
                onBlur={onBlur}
                variant="outlined"
                fullWidth
                disabled={disable ? true : false}
            />
            <FormHelperText>
                <ErrorMessage name={name} />
            </FormHelperText>
        </FormControl>
    );
};

export default CustomTextField