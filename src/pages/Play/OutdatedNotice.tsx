import Button from '@/components/Button';

/** The TV is on a game this phone's copy of the site doesn't have, because the site was updated after it opened. */
const OutdatedNotice = () => (
    <>
        <div className="my-auto flex flex-col gap-5">
            <h1 className="font-display text-5xl leading-none font-bold text-balance">There's a new version</h1>
            <p className="text-xl leading-snug">Refresh to catch up with the TV. You keep your seat.</p>
        </div>
        <Button onClick={() => window.location.reload()}>Refresh</Button>
    </>
);

export default OutdatedNotice;
