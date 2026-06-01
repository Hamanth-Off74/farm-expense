import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
            <h1 className="text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-prime to-sec">
                404
            </h1>
            <p className="text-2xl font-semibold text-gray-800 mt-4">Page Not Found</p>
            <p className="text-gray-500 mt-2 mb-8">
                Sorry, we couldn't find the page you're looking for.
            </p>
            <Link
                to="/"
                className="px-8 py-3 bg-gradient-to-r from-prime to-sec text-white rounded-xl shadow-lg hover:shadow-xl transition-all font-semibold"
            >
                Go Home
            </Link>
        </div>
    );
}
