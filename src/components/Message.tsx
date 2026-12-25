import { Link } from 'react-router-dom';
import { PATHS } from '@/constants/routes';
import { buttonVariants } from './buttonVariants';

type MessageProps = {
    title: string;
    children: React.ReactNode;
};

/** Full-page dead end: missing room, unknown page, crash. */
const Message = ({ title, children }: MessageProps) => (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-5 p-6">
        <h1 className="font-display text-6xl leading-none font-bold text-balance">{title}</h1>
        <p className="text-xl leading-snug">{children}</p>
        <Link to={PATHS.HOME} className={buttonVariants()}>
            Back to Main Match
        </Link>
    </main>
);

export default Message;
