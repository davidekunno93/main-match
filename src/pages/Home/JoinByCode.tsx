import { useState } from 'react';
import { generatePath, useNavigate } from 'react-router-dom';
import Button from '@/components/Button';
import { PATHS } from '@/constants/routes';
import { ROOM_CODE_LENGTH } from '@/room/openRoom';

const JoinByCode = ({ onHost }: { onHost: () => void }) => {
    const navigate = useNavigate();
    const [code, setCode] = useState('');
    const isComplete = code.length === ROOM_CODE_LENGTH;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        navigate(generatePath(PATHS.PLAY, { roomCode: code }));
    };

    return (
        <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-6 px-6 pt-12 pb-6">
            <h1 className="font-display text-5xl leading-none font-bold">Take a seat</h1>
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <label className="flex flex-col gap-2 text-lg font-semibold">
                    Room code
                    <input
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                        maxLength={ROOM_CODE_LENGTH}
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        className="h-22 w-full bg-bone text-center font-display text-[4rem] font-bold tracking-[0.12em] text-ink"
                    />
                </label>
                <Button type="submit" disabled={!isComplete}>
                    {isComplete ? 'Join Room' : 'Enter the code on the TV'}
                </Button>
            </form>
            <Button variant="secondary" className="mt-auto" onClick={onHost}>
                Use this as the big screen
            </Button>
        </main>
    );
};

export default JoinByCode;
