import { HashRouter } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import AppRoutes from "./router";

function App() {
  return (
    <HashRouter>
      <AppLayout>
        <AppRoutes />
      </AppLayout>
    </HashRouter>
  );
}

export default App;
