import CloseRoomButton from './CloseRoomButton';

type HostHeaderProps = {
    title: string;
    roomCode: string;
    onCloseRoom?: () => void;
};

/** Day-stone band with the room code, so latecomers can join from any screen between matches. */
const HostHeader = ({ title, roomCode, onCloseRoom }: HostHeaderProps) => (
    <header className="group flex flex-[216] items-center justify-center surface-day">
        <div className="flex w-[108rem] items-center justify-between">
            <h1 className="font-display text-[8.5rem] leading-[0.9] font-extrabold">{title}</h1>
            <div className="flex items-center gap-12">
                {onCloseRoom && <CloseRoomButton onClose={onCloseRoom} />}
                <p className="flex items-center gap-5 text-[2rem] font-semibold">
                    Room
                    <span className="px-5.5 pt-1 pb-3 font-display text-7xl leading-none font-bold tracking-[0.08em] surface-night">
                        {roomCode}
                    </span>
                </p>
            </div>
        </div>
    </header>
);

export default HostHeader;
