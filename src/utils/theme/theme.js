import { createTheme } from '@mui/material/styles';
import { colors } from './colors';

const theme = createTheme({
    palette: {
        primary: {
            light: colors.blue[200],
            main: colors.blue[500],   // Base Color
            dark: colors.blue[700],
            contrastText: colors.text.whitePrimary,
        },
        secondary: {
            light: colors.yellow[200],
            main: colors.yellow[500], // Base Color
            dark: colors.yellow[700],
            contrastText: colors.text.darkPrimary,
        },
        success: {
            light: colors.green[50],
            main: colors.green.base,
            dark: colors.green[600],
            contrastText: colors.text.whitePrimary,
        },
        error: {
            light: colors.red[100],
            main: colors.red.base,
            dark: colors.red[600],
            contrastText: colors.text.whitePrimary,
        },
        warning: {
            light: colors.orange[50],
            main: colors.orange.base,
            dark: colors.orange[600],
            contrastText: colors.text.whitePrimary,
        },
        info: {
            light: colors.blue[100],
            main: colors.blue[300],
            dark: colors.blue[600],
            contrastText: colors.text.whitePrimary,
        },
        text: {
            primary: colors.text.darkPrimary,
            secondary: colors.text.darkSecondary,
            disabled: colors.grey[300],
        },
        background: {
            default: '#FFFFFF',
            paper: colors.grey[25],
        },
        divider: colors.grey[200],
        action: {
            disabled: colors.grey[300],
            disabledBackground: colors.grey[100],
        },
    },
    typography: {
        fontFamily: '"Noto Sans", "Inter", "Helvetica", "Arial", sans-serif',
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    borderRadius: 8,
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                colorSuccess: {
                    backgroundColor: colors.green[50],
                    color: colors.green[700],
                },
                colorError: {
                    backgroundColor: colors.red[50],
                    color: colors.red[700],
                },
                colorWarning: {
                    backgroundColor: colors.yellow[50],
                    color: colors.yellow[700],
                },
            },
        },
        MuiAlert: {
            styleOverrides: {
                standardSuccess: { backgroundColor: colors.green[50] },
                standardError: { backgroundColor: colors.red[50] },
                standardWarning: { backgroundColor: colors.yellow[50] },
                standardInfo: { backgroundColor: colors.blue[25] },
            },
        },
    },
});

export default theme;
