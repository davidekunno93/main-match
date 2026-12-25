import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import Message from '@/components/Message';

const ErrorPage = () => {
    const error = useRouteError();
    const isNotFound = isRouteErrorResponse(error) && error.status === 404;

    return isNotFound ? (
        <Message title="Nothing here">That page doesn't exist. Check the link, or start from the home screen.</Message>
    ) : (
        <Message title="That broke">Refresh to pick up where you left off.</Message>
    );
};

export default ErrorPage;
