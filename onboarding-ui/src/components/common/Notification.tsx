interface Props {

  message: string;

  type:
    "success"
    |
    "error";
}

function Notification(
  {
    message,
    type
  }: Props
) {

  return (

    <div
      className={`
        p-4
        rounded
        mb-4
        ${
          type ===
          "success"

            ? "bg-green-100 text-green-700"

            : "bg-red-100 text-red-700"
        }
      `}
    >

      {message}

    </div>

  );
}

export default Notification;