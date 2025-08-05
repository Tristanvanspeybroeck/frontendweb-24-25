import { Box, Paper, TextField, Typography } from '@mui/material';
import { useFormContext } from 'react-hook-form';
import { useThemeColor } from '../../contexts/Theme';

export default function LabelInput({
  label,
  name,
  type,
  validationRules,
  ...rest
}) {
  const theme = useThemeColor();
  const {
    register,
    formState: { errors, isSubmitting },
  } = useFormContext();

  const hasError = name in errors;

  return (
    // <Paper sx={{ p: 2, bgcolor: theme.palette.background.paper }}>
      <Box >
        <Typography
          variant="body1"
          sx={{
            color: theme.palette.text.primary,
            mb: 1,
          }}
        >
          {label}
        </Typography>
        <TextField
          {...register(name, validationRules)}
          id={name}
          type={type}
          disabled={isSubmitting}
          error={hasError}
          helperText={errors[name]?.message}
          variant="outlined"
          fullWidth
          data-cy='email_input'
          {...rest}
          sx={{
            input: { color: theme.palette.text.primary },
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                borderColor: theme.palette.text.secondary,
              },
              '&:hover fieldset': {
                borderColor: theme.palette.primary.main,
              },
              '&.Mui-focused fieldset': {
                borderColor: theme.palette.secondary.main,
              },
            },
          }}

        />
      </Box>
    // </Paper>
  );
}