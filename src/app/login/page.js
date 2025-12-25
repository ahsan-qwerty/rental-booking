'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext'; // <-- add this

export default function ApplicantLoginPage() {
  
  const router = useRouter();
  const { login, user, loading } = useAuth(); // <-- add this
  const [form, setForm] = useState({ email: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  useEffect(() => {
    console.log("user: ", user);
    if (user) {
      router.replace("/");
    }
  }, [user, router]);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const res = await fetch('http://localhost/tdap-bp-cars-backend/api/auth/login.php', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      // 🆕 Store user in AuthContext
      login(data.user);

      // redirect after successful login
      router.push('/');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };


  if (loading && user) return <p>Loading...</p>;

  {loading && user ? <p>Loading...</p> : (  <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
    <div className="w-full max-w-md rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-center text-xl font-bold text-gray-900">
        Applicant Login
      </h1>

      {errorMsg && (
        <p className="mb-2 rounded bg-red-100 px-3 py-2 text-red-600 text-sm">
          {errorMsg}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="email"
          placeholder="Email"
          required
          className="rounded-md border px-3 py-2 text-sm shadow-sm w-full"
          value={form.email}
          onChange={handleChange}
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="rounded-md border px-3 py-2 text-sm shadow-sm w-full"
          value={form.password}
          onChange={handleChange}
        />

        <Button type="submit" className="mt-2 w-full">
          Login
        </Button>
      </form>
    </div>
  </main>)}
}

// return (

//   <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
//     <div className="w-full max-w-md rounded-lg border bg-white p-6 shadow-sm">
//       <h1 className="mb-4 text-center text-xl font-bold text-gray-900">
//         Applicant Login
//       </h1>

//       {errorMsg && (
//         <p className="mb-2 rounded bg-red-100 px-3 py-2 text-red-600 text-sm">
//           {errorMsg}
//         </p>
//       )}

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <input
//           name="email"
//           placeholder="Email"
//           required
//           className="rounded-md border px-3 py-2 text-sm shadow-sm w-full"
//           value={form.email}
//           onChange={handleChange}
//         />

//         <input
//           name="password"
//           type="password"
//           placeholder="Password"
//           required
//           className="rounded-md border px-3 py-2 text-sm shadow-sm w-full"
//           value={form.password}
//           onChange={handleChange}
//         />

//         <Button type="submit" className="mt-2 w-full">
//           Login
//         </Button>
//       </form>
//     </div>
//   </main>
// );
