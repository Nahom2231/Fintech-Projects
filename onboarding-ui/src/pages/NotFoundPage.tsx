import {
  Link
} from "react-router-dom";

function NotFoundPage() {

  return (

    <div
      className="
      min-h-screen
      flex
      items-center
      justify-center"
    >

      <div
        className="text-center"
      >

        <h1
          className="
          text-6xl
          font-bold"
        >

          404

        </h1>

        <p>
          Page not found
        </p>

        <Link
          className="
          text-blue-600"
          to="/"
        >

          Back to Home

        </Link>

      </div>

    </div>

  );
}

export default NotFoundPage;