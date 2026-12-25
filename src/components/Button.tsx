import type { VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';
import { buttonVariants } from './buttonVariants';

type ButtonProps = React.ComponentProps<'button'> & VariantProps<typeof buttonVariants>;

/** When disabled, the label should say what is missing: "Pick a mask", not a greyed-out "Sit down". */
const Button = ({ variant, className, type = 'button', ...props }: ButtonProps) => (
    <button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />
);

export default Button;
