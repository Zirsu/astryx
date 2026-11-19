// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file PopoverOutsidePress.test.tsx
 * @input usePopover with `isModal` false and true
 * @output Tests for how a press outside closes a non-modal popover, which
 *   the browser's light dismiss does not own
 * @position Colocated with usePopover.tsx
 */

import {afterEach, describe, expect, it, vi} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import {usePopover} from './usePopover';

afterEach(() => {
  vi.restoreAllMocks();
});

interface TipProps {
  isModal?: boolean;
  hasLightDismiss?: boolean;
  onHide?: () => void;
}

function Tip({isModal = false, hasLightDismiss, onHide}: TipProps) {
  const popover = usePopover({
    dialogLabel: 'Tip',
    isModal,
    hasLightDismiss,
    hasAutoFocus: false,
    onHide,
  });
  return (
    <>
      <button
        type="button"
        ref={popover.triggerRef}
        {...popover.triggerProps}
        onClick={() => popover.toggle()}>
        Filters
      </button>
      <button type="button">Elsewhere</button>
      <output>{popover.isOpen ? 'open' : 'closed'}</output>
      {popover.render(<button type="button">Got it</button>)}
    </>
  );
}

const pointer = (pointerType: string, x = 0, y = 0) => ({
  pointerType,
  pointerId: 1,
  clientX: x,
  clientY: y,
  composed: true,
});

function press(element: Element, pointerType = 'mouse') {
  fireEvent.pointerDown(element, pointer(pointerType));
  fireEvent.pointerUp(element, pointer(pointerType));
}

function open() {
  fireEvent.click(screen.getByRole('button', {name: 'Filters'}));
  expect(screen.getByRole('status')).toHaveTextContent('open');
}

describe('usePopover: a press outside a non-modal popover', () => {
  it('leaves light dismiss to its own watch: the layer is a manual popover', () => {
    render(<Tip />);
    open();
    expect(document.querySelector('[popover]')).toHaveAttribute(
      'popover',
      'manual',
    );
  });

  it('keeps the browser light dismiss for a modal popover', () => {
    render(<Tip isModal />);
    open();
    expect(document.querySelector('[popover]')).toHaveAttribute(
      'popover',
      'auto',
    );
  });

  it('closes for a press that starts and ends outside, and reports the hide', () => {
    const onHide = vi.fn();
    render(<Tip onHide={onHide} />);
    open();
    press(screen.getByRole('button', {name: 'Elsewhere'}));
    expect(screen.getByRole('status')).toHaveTextContent('closed');
    expect(onHide).toHaveBeenCalledOnce();
  });

  it('stays open for a press inside it', () => {
    render(<Tip />);
    open();
    press(screen.getByRole('button', {name: 'Got it', hidden: true}));
    expect(screen.getByRole('status')).toHaveTextContent('open');
  });

  it('leaves a press on its trigger to the trigger', () => {
    const onHide = vi.fn();
    render(<Tip onHide={onHide} />);
    open();
    press(screen.getByRole('button', {name: 'Filters'}));
    expect(onHide).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('open');
  });

  it('stays open while a finger outside pans the page, and closes for a tap', () => {
    render(<Tip />);
    open();
    const elsewhere = screen.getByRole('button', {name: 'Elsewhere'});
    fireEvent.pointerDown(elsewhere, pointer('touch'));
    fireEvent.pointerMove(elsewhere, pointer('touch', 0, 40));
    fireEvent.pointerUp(elsewhere, pointer('touch', 0, 40));
    expect(screen.getByRole('status')).toHaveTextContent('open');
    press(elsewhere, 'touch');
    expect(screen.getByRole('status')).toHaveTextContent('closed');
  });

  it('stays open for a press outside when light dismiss is off', () => {
    render(<Tip hasLightDismiss={false} />);
    open();
    press(screen.getByRole('button', {name: 'Elsewhere'}));
    expect(screen.getByRole('status')).toHaveTextContent('open');
  });

  it('stops closing when light dismiss turns off while it is open', () => {
    const {rerender} = render(<Tip />);
    open();
    rerender(<Tip hasLightDismiss={false} />);
    press(screen.getByRole('button', {name: 'Elsewhere'}));
    expect(screen.getByRole('status')).toHaveTextContent('open');
  });

  it('reports nothing more for a second press outside after the close', () => {
    const onHide = vi.fn();
    render(<Tip onHide={onHide} />);
    open();
    press(screen.getByRole('button', {name: 'Elsewhere'}));
    press(screen.getByRole('button', {name: 'Elsewhere'}));
    expect(onHide).toHaveBeenCalledOnce();
  });
});
