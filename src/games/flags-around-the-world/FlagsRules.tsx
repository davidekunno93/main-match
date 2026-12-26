import Flag from './components/Flag';
import { useFlagsLoaded } from './flagImages';
import './rules.css';

const SHOWN = ['ie', 'br', 'ke', 'jp'];
const GRID = ['ci', 'br', 'gr', 'ie', 'in', 'it', 'ca', 'no', 'ke', 'th'];
const RIGHT = ['ie', 'br', 'ke'];

/** Flags flash past, then three of them turn up in a grid full of look-alikes. Sized in cqw, to fit any frame. */
const FlagsRules = () => {
    // The setup screen is a good time for the TV to fetch the flags for the match.
    useFlagsLoaded();

    return (
        <div className="@container size-full">
            <div className="relative grid h-full place-items-center">
                {SHOWN.map((code) => (
                    <span key={code} className="flags-around-the-world-rules-flash absolute">
                        <Flag code={code} className="w-[56cqw]" />
                    </span>
                ))}
                <ul className="flags-around-the-world-rules-grid grid grid-cols-5 gap-[2.4cqw]">
                    {GRID.map((code) => (
                        <li key={code} className="relative">
                            {RIGHT.includes(code) && (
                                <span className="flags-around-the-world-rules-ring absolute -inset-[1.5cqw] bg-brass" />
                            )}
                            <span className="relative block">
                                <Flag code={code} className="w-[16.4cqw]" />
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default FlagsRules;
