import Composer from "../../../../components/Composer";

export interface AskChip {
  name: string;
  icon?: string;
  onRemove?: () => void;
}

export default function AskBox({
  boxShadow = "none",
  label = "全部知识库",
  chips = [],
  onSend,
}: {
  boxShadow?: string;
  label?: string;
  chips?: AskChip[];
  onSend?: (text: string) => void;
}) {
  return (
    <Composer
      variant="welcome"
      placeholder="有问题尽管问"
      onSend={onSend ?? (() => {})}
      knowledgeLabel={label}
      headerChips={chips}
      showAttach={false}
      style={{ width: "100%", maxWidth: 860, boxShadow }}
    />
  );
}
