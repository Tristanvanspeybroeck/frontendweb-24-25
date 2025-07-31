import { NavLink } from 'react-router-dom';
import { Button } from '@mui/material';
import { useThemeColor } from '../../contexts/Theme';

export default function NavbarButton({ link, name }) {
  const theme = useThemeColor()
  return (<NavLink to={link} end>
    {({ isActive }) => (
      <Button
        sx={{
          textTransform: 'none',
          borderBottom: isActive ? `2px solid ${theme.palette.secondary.main}` : 'none',
          color: isActive ? theme.palette.text.secondairy : theme.palette.text.primary,
        }}
      >
        {name}
      </Button>
    )}
  </NavLink>
  )
}