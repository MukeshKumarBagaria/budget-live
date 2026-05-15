/**
 * Local shadcn/ui primitives, scoped to the budget-expenditure feature.
 *
 * These wrap radix-ui primitives with Tailwind classes and exist only because
 * the prototype was authored against shadcn. The rest of the project uses the
 * Material-UI based primitives in `src/components/ui/`.
 */

export { Button, buttonVariants } from './button';
export { Input } from './input';
export { Textarea } from './textarea';
export { Label } from './label';
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent } from './card';
export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor } from './popover';
export { Checkbox } from './checkbox';
export {
    Dialog,
    DialogPortal,
    DialogOverlay,
    DialogTrigger,
    DialogClose,
    DialogContent,
    DialogHeader,
    DialogFooter,
    DialogTitle,
    DialogDescription,
} from './dialog';
export {
    Select,
    SelectGroup,
    SelectValue,
    SelectTrigger,
    SelectContent,
    SelectLabel,
    SelectItem,
    SelectSeparator,
    SelectScrollUpButton,
    SelectScrollDownButton,
} from './select';
