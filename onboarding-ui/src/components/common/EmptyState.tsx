interface Props {

  message: string;
}

function EmptyState(
  { message }: Props
) {

  return (

    <div
      className="
      bg-white
      rounded-xl
      p-10
      text-center
      shadow"
    >

      <p
        className="
        text-gray-500"
      >

        {message}

      </p>

    </div>

  );
}

export default EmptyState;