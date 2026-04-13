import { useNavigate } from "react-router-dom";

function Home() {

  const navigate = useNavigate();

  const startApp = () => {
    navigate("/login");
  };

  return (

    <div
      style={{
        height: "100vh",
        backgroundImage:
          "url('https://images.unsplash.com/photo-1554224155-6726b3ff858f')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}
    >

      <div className="text-center text-white bg-dark bg-opacity-50 p-5 rounded">

        <h1 className="mb-3">
          Application de Gestion Financière
        </h1>

        <p className="mb-4">
          Suivez vos revenus, dépenses et votre trésorerie
          en temps réel grâce à une interface simple
          et intelligente.
        </p>

        <button
          className="btn btn-primary btn-lg"
          onClick={startApp}
        >
          Commencer l'aventure
        </button>

      </div>

    </div>

  );

}

export default Home;