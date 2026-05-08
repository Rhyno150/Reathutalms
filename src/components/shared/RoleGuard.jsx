const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

/**
 * Wraps any page/component and enforces role-based access.
 * - requiredRole="admin" → only admins allowed, others redirected to Home
 * - No requiredRole → just ensures user is authenticated
 */
export default function RoleGuard({ children, requiredRole = null }) {
  const [authorized, setAuthorized] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    db.auth.me().then((u) => {
      if (requiredRole && u.role !== requiredRole) {
        navigate(createPageUrl("Home"));
      } else {
        setAuthorized(true);
      }
    }).catch(() => db.auth.redirectToLogin(window.location.href));
  }, []);

  if (!authorized) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return children;
}