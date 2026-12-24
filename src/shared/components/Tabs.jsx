import { Tabs as HeroTabs } from '@heroui/react';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Tabs({ items = [], fallbackTo = '' }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const rootRef = useRef(null);
  const selectedKey = items.some((item) => item.to === pathname)
    ? pathname
    : items.some((item) => item.to === fallbackTo)
      ? fallbackTo
      : items[0]?.to;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const scroller = rootRef.current?.querySelector('.tabs__list-container__scroller');
      const selected = rootRef.current?.querySelector('[data-selected="true"]');
      if (!scroller || !selected) return;

      const padding = 16;
      const scrollerRect = scroller.getBoundingClientRect();
      const selectedRect = selected.getBoundingClientRect();

      if (selectedRect.left < scrollerRect.left + padding) {
        scroller.scrollBy({ left: selectedRect.left - scrollerRect.left - padding, behavior: 'smooth' });
      } else if (selectedRect.right > scrollerRect.right - padding) {
        scroller.scrollBy({ left: selectedRect.right - scrollerRect.right + padding, behavior: 'smooth' });
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname, selectedKey]);

  if (!items.length) return null;

  return (
    <div ref={rootRef} className="max-w-full">
      <HeroTabs
        align="start"
        selectedKey={selectedKey}
        variant="primary"
        className="module-tabs max-w-full"
        onSelectionChange={(key) => {
          const to = String(key);
          if (to && to !== pathname) navigate(to);
        }}
      >
        <HeroTabs.ListContainer>
          <HeroTabs.List aria-label="Module screens">
            {items.map((item, index) => (
              <HeroTabs.Tab key={item.to} id={item.to} className="whitespace-nowrap">
                {index > 0 ? <HeroTabs.Separator /> : null}
                {item.label}
                <HeroTabs.Indicator />
              </HeroTabs.Tab>
            ))}
          </HeroTabs.List>
        </HeroTabs.ListContainer>
      </HeroTabs>
    </div>
  );
}
