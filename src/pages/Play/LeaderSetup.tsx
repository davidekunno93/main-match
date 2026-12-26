import Button from '@/components/Button';
import type { SettingValue } from '@/games/settings';
import type { RegisteredGame } from '@/games/types';
import { getUnavailableReason } from '@/room/joinRules';
import type { PublicRoom } from '@/room/types';
import SettingControl from './SettingControl';

type LeaderSetupProps = {
    room: PublicRoom;
    game: RegisteredGame;
    onChangeSetting: (key: string, value: SettingValue) => void;
    onShowStory: () => void;
    onStart: () => void;
    onBack: () => void;
};

/** The settings form is built from the game's schema, so games never write their own. */
const LeaderSetup = ({ room, game, onChangeSetting, onShowStory, onStart, onBack }: LeaderSetupProps) => {
    const unavailableReason = getUnavailableReason(room.players, game.id);

    return (
        <div className="flex flex-1 flex-col gap-5">
            <h1 className="font-display text-5xl leading-none font-bold">{game.name}</h1>
            <p className="text-xl leading-snug">{game.howToPlay}</p>
            {game.story && (
                <Button variant="secondary" onClick={onShowStory}>
                    Show the rules on the TV
                </Button>
            )}
            {Object.entries(game.settings).map(([key, field]) => {
                const labelId = `setting-${key}`;
                return (
                    <div key={key} className="flex flex-col gap-2">
                        <p id={labelId} className="text-lg font-semibold">
                            {field.label}
                        </p>
                        {field.help && <p className="text-lg">{field.help}</p>}
                        <SettingControl
                            field={field}
                            labelId={labelId}
                            value={room.settings[key] ?? field.default}
                            onChange={(value) => onChangeSetting(key, value)}
                        />
                    </div>
                );
            })}
            <div className="mt-auto flex flex-col gap-4.5">
                <Button disabled={unavailableReason !== null} onClick={onStart}>
                    {unavailableReason ?? 'Start the game'}
                </Button>
                <Button variant="secondary" onClick={onBack}>
                    Choose another game
                </Button>
            </div>
        </div>
    );
};

export default LeaderSetup;
