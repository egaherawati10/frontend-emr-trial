import withAuth from "next-auth/middleware";
import { NextRequest } from "next/server";

export default withAuth({
    callbacks: {
        authorized: ({ token, req }: { token: any; req: NextRequest }) => {
            if (req.nextUrl.pathname.startsWith("/admin")) return token?.role === 'admin';
            if (req.nextUrl.pathname.startsWith("/doctor")) return token?.role === 'doctor';
            if (req.nextUrl.pathname.startsWith("/patient")) return token?.role === 'patient';
            if (req.nextUrl.pathname.startsWith("/pharmacist")) return token?.role === 'pharmacist';
            if (req.nextUrl.pathname.startsWith("/cashier")) return token?.role === 'cashier';
            if (req.nextUrl.pathname.startsWith("/registrations_clerk")) return token?.role === 'registrations_clerk';

            return !!token;
        },
    },
});

export const config = {
    matcher: [
        '/admin/:path*',
        '/doctor/:path*',
        '/patient/:path*',
        '/pharmacist/:path*',
        '/cashier/:path*',
        '/registrations_clerk/:path*'
    ],
};