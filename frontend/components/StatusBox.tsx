import Image from 'next/image';

interface StatusBoxProps {
  title: string;
  status: string;
  image?: string;
}

export default function StatusBox({ title, status, image }: StatusBoxProps) {
  return (
    <div className="status-box">
      <h3>{title}</h3>
      <span className={`status ${status}`}>{status}</span>
      {image && (
        <div className="image-container">
          <Image src={image} alt={title} className="shadow-img" width={50} height={50} />
        </div>
      )}
    </div>
  );
}
