import { createContext, useContext } from "react";

/* Replaces location.hash + go(): the root app provides `navigate(path)` (e.g. navigate("/wallet")). */
export const NavContext = createContext(() => {});
export const useNavigate = () => useContext(NavContext);

export function Link({ to, onClick, children, ...rest }) {
  const navigate = useNavigate();
  return (
    <a
      href={"#" + to}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
