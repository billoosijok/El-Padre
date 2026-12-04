import { Button } from "@heroui/button";
import {
    Dropdown,
    DropdownItem,
    DropdownMenu,
    DropdownTrigger,
} from "@heroui/dropdown";
import { Link } from "react-router-dom";
import { useI18n } from "@/hooks/useTranslations";
import { useState } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { getUpcomingEventLinks } from "@/config/eventBanner";

export const MenuDropdown = ({ theme = "dark" }: { theme?: "light" | "dark" }) => {
    const { goodLabel, getLocalizedPath } = useI18n();
    const [isOpen, setIsOpen] = useState(false);
    const isLight = theme === "light";
    const itemClass = `${isLight ? "text-zinc-800" : "text-white"} hover:text-padre-primary uppercase tracking-widest text-xs py-3`;

    const items = [
        { key: "food", href: "/menu", label: goodLabel("menu_tapas") },
        { key: "brunch", href: "/brunch", label: goodLabel("brunch") },
        // Festive menus (Noël, Nouvel An) until their event has ended
        ...getUpcomingEventLinks().map((event) => ({
            key: event.id,
            href: event.href,
            label: goodLabel(event.navLabelKey as any),
        })),
        { key: "cocktails", href: "/boissons#alcool-cocktails", label: goodLabel("signature_cocktails") },
        { key: "vin", href: "/boissons#vin-les-rouges", label: goodLabel("vin") },
        { key: "drinks", href: "/boissons#alcool-beers", label: goodLabel("boissons") },
    ];

    return (
        <Dropdown
            onOpenChange={setIsOpen}
            classNames={{
                content: isLight
                    ? "bg-white border border-black/10 text-zinc-800 rounded-sm p-2 min-w-[200px]"
                    : "bg-black/90 border border-white/10 rounded-sm p-2 min-w-[200px]"
            }}
        >
            <DropdownTrigger>
                <Button
                    className={`bg-transparent uppercase tracking-[0.2em] text-xs font-bold font-lato hover:text-padre-primary transition-colors p-0 md:data-[hover=true]:bg-transparent ${isLight ? "text-zinc-700" : "text-white"}`}
                    disableRipple
                    endContent={
                        <ChevronDownIcon
                            className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                            size={16}
                        />
                    }
                >
                    {goodLabel("menu")}
                </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label="Menu Navigation" className="font-lato" items={items}>
                {(item) => (
                    <DropdownItem key={item.key} className={itemClass} textValue={item.label}>
                        <Link to={getLocalizedPath(item.href)} className="w-full block h-full">
                            {item.label}
                        </Link>
                    </DropdownItem>
                )}
            </DropdownMenu>
        </Dropdown>
    );
};
