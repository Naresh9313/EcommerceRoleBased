const LoadingSpinner = ({ text = 'Loading...' }) => {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  );
};

export default LoadingSpinner;
