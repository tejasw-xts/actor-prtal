import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const PageTransition = ({ children }) => {
  const location = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(false);
    const t = setTimeout(() => setShow(true), 20);
    return () => clearTimeout(t);
  }, [location.pathname]);

  return (
    <div className={`page-transition ${show ? 'page-visible' : ''}`}>
      {children}
    </div>
  );
};

export default PageTransition;
