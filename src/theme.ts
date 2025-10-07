import { alpha, createTheme, responsiveFontSizes } from '@mui/material/styles';

const base = createTheme({
    palette: {
        mode: 'light',
        primary: { main: '#5D688A', contrastText: '#fff' },
        secondary: { main: '#F7A5A5', contrastText: '#3D2D2D' },
        background: {
            default: '#FFF2EF',
            paper: alpha('#FFDBB6', 0.7),
        },
        text: {
            primary: '#1F2333',
            secondary: alpha('#1F2333', 0.72),
        },
        error: { main: '#D64550' },
        success: { main: '#4BAE7D' },
    },
    shape: { borderRadius: 18 },
    typography: {
        fontFamily: "'Manrope', 'Inter', 'Segoe UI', sans-serif",
        h1: { fontWeight: 700, letterSpacing: '-0.04em' },
        h2: { fontWeight: 700, letterSpacing: '-0.02em' },
        h3: { fontWeight: 700 },
        button: { fontWeight: 700, textTransform: 'none', letterSpacing: '0.02em' },
        subtitle1: { fontWeight: 600 },
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    background: '#FFF2EF',
                    minHeight: '100vh',
                    backgroundImage:
                        'radial-gradient(circle at 20% 20%, rgba(247,165,165,0.35) 0, transparent 45%),' +
                        'radial-gradient(circle at 80% 0%, rgba(93,104,138,0.25) 0, transparent 50%)',
                },
            },
        },
        MuiButton: {
            defaultProps: {
                disableElevation: true,
            },
            styleOverrides: {
                root: {
                    borderRadius: 999,
                    paddingLeft: 24,
                    paddingRight: 24,
                },
                containedPrimary: {
                    backgroundImage: 'linear-gradient(135deg, #5D688A 0%, #F7A5A5 120%)',
                },
                containedSecondary: {
                    backgroundImage: 'linear-gradient(135deg, #F7A5A5 0%, #FFDBB6 100%)',
                    color: '#3D2D2D',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backdropFilter: 'blur(16px)',
                    backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.8), rgba(255,255,255,0.6))',
                    borderRadius: 24,
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 24,
                    border: '1px solid rgba(93,104,138,0.12)',
                    boxShadow: '0 20px 50px rgba(93, 104, 138, 0.15)',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    borderRadius: 24,
                },
            },
        },
        MuiAlert: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                },
            },
        },
    },
});

const theme = responsiveFontSizes(base);
export default theme;
