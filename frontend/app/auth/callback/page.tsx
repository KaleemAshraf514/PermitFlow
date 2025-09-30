'use client'; // This component needs to run in the browser

import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

// A simple component to show a loading message
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-blue-600"></div>
    </div>
  );
}

export default function AuthCallbackPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    // 1. Grab the token from the URL's query parameters
    const token = searchParams.get('token');

    if (token) {
      console.log('Token received:', token);
      // 2. Save the token to the browser's local storage.
      // This is how the app will remember the user is logged in.
      localStorage.setItem('accessToken', token);

      // 3. Redirect the user to their dashboard.
      router.push('/dashboard');
    } else {
      // If for some reason there's no token, send them back to the login page.
      console.error('No token found in URL.');
      router.push('/');
    }
  }, [searchParams, router]); // The effect runs when these values are available

  return (
    <main className="flex items-center justify-center min-h-screen">
      <div>
        <LoadingSpinner />
        <p className="mt-4 text-lg">Authenticating, please wait...</p>
      </div>
    </main>
  );
}