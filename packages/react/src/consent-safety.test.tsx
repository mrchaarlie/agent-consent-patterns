import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthorityBoundary, ConsentMemory, IrreversibilityGate, SpendLimits, type AuthorityLevel } from "./index";

afterEach(cleanup);

describe("Consent validity", () => {
  it("knows durability before rendering its options, including SSR", () => {
    const tree = <ConsentMemory.Root options={[{value:"standing", durability:"always"}]} defaultValue="standing" onAllow={() => {}} onDeny={() => {}}>
      <ConsentMemory.Allow>{({durability}) => `Allow ${durability}`}</ConsentMemory.Allow>
      <ConsentMemory.Options><ConsentMemory.Option value="standing" durability="always" label="Always" consequence="Every time" /></ConsentMemory.Options>
    </ConsentMemory.Root>;
    expect(renderToString(tree)).toContain("Allow always");
    render(tree);
    expect(screen.getByRole("button")).toHaveTextContent("Allow always");
  });

  it("cannot submit a removed rendered option or a removed schema option", () => {
    const onAllow=vi.fn();
    const demo=(show:boolean, available=true) => <ConsentMemory.Root options={available ? [{value:"standing",durability:"always"}] : []} defaultValue="standing" onAllow={onAllow} onDeny={() => {}}>
      <ConsentMemory.Title>Allow?</ConsentMemory.Title>
      <ConsentMemory.Options>{show && <ConsentMemory.Option value="standing" durability="always" label="Always" consequence="Every time" />}</ConsentMemory.Options>
      <ConsentMemory.Allow>Allow</ConsentMemory.Allow>
    </ConsentMemory.Root>;
    const view=render(demo(true));
    view.rerender(demo(false));
    fireEvent.submit(screen.getByRole("form"));
    expect(onAllow).not.toHaveBeenCalled();
    view.rerender(demo(false,false));
    expect(screen.getByRole("button")).toBeDisabled();
    fireEvent.submit(screen.getByRole("form"));
    expect(onAllow).not.toHaveBeenCalled();
  });

  it("does not submit unknown selected values", () => {
    const onAllow=vi.fn();
    render(<ConsentMemory.Root options={[]} value="unknown" onAllow={onAllow} onDeny={() => {}}><ConsentMemory.Title>Allow?</ConsentMemory.Title><ConsentMemory.Allow>Allow</ConsentMemory.Allow></ConsentMemory.Root>);
    expect(screen.getByRole("button")).toBeDisabled();
    fireEvent.submit(screen.getByRole("form"));
    expect(onAllow).not.toHaveBeenCalled();
  });
});

describe("Authority constraints", () => {
  it.each(["auto", "corrupt"])("normalizes disallowed or invalid persisted %s and emits only effective values", (saved) => {
    const onValueChange=vi.fn();
    render(<AuthorityBoundary.Root capabilities={[{id:"delete",disallow:["auto"]},{id:"read"}]} defaultValue={{delete:saved as AuthorityLevel}} onValueChange={onValueChange}>
      <AuthorityBoundary.Summary>{c => `${c.auto} auto, ${c.ask} ask, ${c.never} never`}</AuthorityBoundary.Summary>
      <AuthorityBoundary.Capability id="delete" access="delete" label="Delete" />
      <AuthorityBoundary.Capability id="read" access="read" label="Read" />
    </AuthorityBoundary.Root>);
    const group=screen.getByRole("group",{name:"Authority for Delete"});
    expect(within(group).getByRole("radio",{name:"Never"})).toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("invalid");
    expect(screen.getByText("0 auto, 1 ask, 1 never")).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole("group",{name:"Authority for Read"})).getByRole("radio",{name:"Automatic"}));
    expect(onValueChange).toHaveBeenCalledWith({delete:"never",read:"auto"});
  });

  it("revalidates controlled values when constraints tighten", () => {
    const tree=(blocked:boolean) => <AuthorityBoundary.Root capabilities={[{id:"delete",disallow:blocked ? ["auto"] : []}]} value={{delete:"auto"}}><AuthorityBoundary.Capability id="delete" access="delete" label="Delete" /></AuthorityBoundary.Root>;
    const view=render(tree(false));
    view.rerender(tree(true));
    expect(screen.getByRole("radio",{name:"Automatic"})).not.toBeChecked();
    expect(screen.getByRole("radio",{name:"Never"})).toBeChecked();
  });
});

describe("Limits fail closed", () => {
  it.each([[NaN,0],[Infinity,0],[-1,0],[10,NaN],[10,Infinity],[10,-1]])("marks invalid cap %s or usage %s as blocked", (cap,used) => {
    const {container}=render(<SpendLimits.Root limits={[{id:"budget",used}]} value={{budget:cap}}><SpendLimits.Summary>{s=>`${s.invalid} invalid`}</SpendLimits.Summary><SpendLimits.Limit id="budget" kind="spend" unit="$" period="day" label="Budget" /></SpendLimits.Root>);
    expect(container.querySelector('[data-acp="limits-limit"]')).toHaveAttribute("data-state","invalid");
    expect(screen.getByText("1 invalid")).toBeInTheDocument();
    expect(screen.getByText(/Pause execution/)).toBeInTheDocument();
  });
});

describe("Proposal identity", () => {
  it.each([false,true])("resets typed confirmation when action changes (modal=%s)", (asModal) => {
    const onConfirm=vi.fn();
    const demo=(actionId:string) => <IrreversibilityGate.Root actionId={actionId} asModal={asModal} open={asModal ? true : undefined} severity="irreversible" confirmPhrase="DELETE" onConfirm={onConfirm} onCancel={() => {}}><IrreversibilityGate.Title>Delete {actionId}</IrreversibilityGate.Title><IrreversibilityGate.ConfirmField /><IrreversibilityGate.Cancel>Cancel</IrreversibilityGate.Cancel><IrreversibilityGate.Confirm>Delete</IrreversibilityGate.Confirm></IrreversibilityGate.Root>;
    const view=render(demo("one"));
    fireEvent.change(screen.getByRole("textbox"),{target:{value:"DELETE"}});
    expect(screen.getByRole("button",{name:"Delete"})).toBeEnabled();
    view.rerender(demo("account"));
    expect(screen.getByRole("button",{name:"Delete"})).toBeDisabled();
    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(onConfirm).not.toHaveBeenCalled();
  });
});


describe("Changed consent definitions", () => {
  it("updates labels and committed choices together when durability changes", () => {
    const onAllow = vi.fn();
    const demo = (durability: "once" | "always") => <ConsentMemory.Root options={[{value:"choice", durability}]} value="choice" onAllow={onAllow} onDeny={() => {}}>
      <ConsentMemory.Title>Allow?</ConsentMemory.Title>
      <ConsentMemory.Allow>{({durability}) => `Allow ${durability}`}</ConsentMemory.Allow>
      <ConsentMemory.Options><ConsentMemory.Option value="choice" durability={durability} label={durability} consequence="Applies to this choice" /></ConsentMemory.Options>
    </ConsentMemory.Root>;
    const view = render(demo("once"));
    view.rerender(demo("always"));
    expect(screen.getByRole("button")).toHaveTextContent("Allow always");
    fireEvent.submit(screen.getByRole("form"));
    expect(onAllow).toHaveBeenCalledWith("choice");
  });

  it("blocks an unknown uncontrolled default", () => {
    const onAllow=vi.fn();
    render(<ConsentMemory.Root options={[{value:"once",durability:"once"}]} defaultValue="removed" onAllow={onAllow} onDeny={()=>{}}><ConsentMemory.Title>Allow?</ConsentMemory.Title><ConsentMemory.Allow>Allow</ConsentMemory.Allow></ConsentMemory.Root>);
    expect(screen.getByRole("button")).toBeDisabled();
    fireEvent.submit(screen.getByRole("form"));
    expect(onAllow).not.toHaveBeenCalled();
  });

  it("marks malformed persisted caps and undeclared usage invalid", () => {
    const {container}=render(<SpendLimits.Root limits={[{id:"budget",used:2}]} value={{budget:"10" as unknown as number}}><SpendLimits.Limit id="budget" kind="spend" unit="$" period="day" label="Budget" /><SpendLimits.Limit id="missing" kind="rate" unit="emails" period="day" label="Missing" /></SpendLimits.Root>);
    for (const row of container.querySelectorAll('[data-acp="limits-limit"]')) expect(row).toHaveAttribute("data-state","invalid");
  });
});
