import { useRef, useMemo, type Dispatch, type SetStateAction } from 'react';
import JoditEditor from 'jodit-react';
import type { FormType } from '../types/type';

interface WYSIWYGProps {
	placeholder?: string;
	content: string;
	setContent: Dispatch<SetStateAction<FormType>>
}

const WYSIWYG: React.FC<WYSIWYGProps> = ({ placeholder, content, setContent }) => {

	const editor = useRef(null);

	const config = useMemo(() => ({
		readonly: false,
		placeholder: placeholder || 'Start typings...'
	}),
		[placeholder]
	);

	return (
		<JoditEditor
			ref={editor}
			value={content}
			config={config}
			tabIndex={1}
			onBlur={newContent => setContent((prev) => ({ ...prev, answer: newContent }))}
		/>
	);
}

export default WYSIWYG;