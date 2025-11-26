import { useAuth } from './useAuth';

const AlertBox = () => {
  const { alerts, removeAlert } = useAuth();

  return (
    <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 9999 }}>
      {alerts.map(alert => (
        <div
          key={alert.id}
          className={`alert alert-${alert.type} alert-dismissible fade show`}
          role="alert"
        >
          {alert.message}
          <button
            type="button"
            className="btn-close"
            onClick={() => removeAlert(alert.id)}
          ></button>
        </div>
      ))}
    </div>
  );
};

export default AlertBox;
