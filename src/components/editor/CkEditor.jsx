import React from "react";
import { CKEditor } from "ckeditor4-react";
import { API_BASE } from "../../utils/constants";

const MyCKEditor = ({ formik, fieldName, value }) => {
  const setImagesCrossorigin = (editor) => {
    if (!editor) return;
    const images = editor.document.$.querySelectorAll(".cke img");
    for (let i = 0; i < images.length; i++) {
      images[i].setAttribute("crossorigin", "anonymous");
    }
  };
  return (
    <CKEditor
      initData={value}
      data={value}
      config={{
        extraAllowedContent:
          "img[alt,border,width,height,align,vspace,hspace,!src];",
        allowedContent: true,
        extraPlugins:
          "indentblock, divarea,justify ,emoji,colorbutton,colordialog,image2,uploadimage", //easyimage
        // filebrowserUploadUrl:
        //   "https://ckeditor.com/apps/ckfinder/3.4.5/core/connector/php/connector.php?command=QuickUpload&type=Files",
        // filebrowserImageBrowseUrl:
        //   "'https://ckeditor.com/apps/ckfinder/3.4.5/ckfinder.html?type=Images'",
        // filebrowserBrowseUrl:
        //   "https://ckeditor.com/apps/ckfinder/3.4.5/ckfinder.html",
        // uploadUrl:
        //   "https://ckeditor.com/apps/ckfinder/3.4.5/core/connector/php/connector.php?command=QuickUpload&type=Files&responseType=json",
        // filebrowserImageUploadUrl:
        //   "https://ckeditor.com/apps/ckfinder/3.4.5/core/connector/php/connector.php?command=QuickUpload&type=Images",

        filebrowserUploadUrl: `${API_BASE}userAccess/getImageUrl`,
        // filebrowserImageBrowseUrl: `${API_BASE}userAccess/getImageUrl`,
        // filebrowserBrowseUrl: `${API_BASE}userAccess/getImageUrl`,
        uploadUrl: `${API_BASE}userAccess/getImageUrl`,
        filebrowserImageUploadUrl: `${API_BASE}userAccess/getImageUrl`,
        image2_config: {
          // Add crossorigin attribute for images
          extraAttributes: {
            img: { crossorigin: "anonymous" },
          },
        },
        removeButtons: "Underline,Subscript,Superscript",
        removeDialogTabs: "image:advanced;link:advanced",
        customToolbar: [
          {
            name: "tools",
            items: ["Maximize", "ShowBlocks", "-", "Attachments"],
          },
          {
            name: "image",
            items: ["Upload", "ShowBlocks", "-", "Attachments"],
          },
          {
            name: "document",
            items: ["mode", "document", "doctools"],
          },
          {
            name: "paragraph",
            groups: ["list", "indent", "blocks", "align", "bidi"],
            items: [
              "NumberedList",
              "BulletedList",
              "-",
              "Outdent",
              "Indent",
              "-",
              "Blockquote",
              "CreateDiv",
              "-",
              "JustifyLeft",
              "JustifyCenter",
              "JustifyRight",
              "JustifyBlock",
              "-",
              "BidiLtr",
              "BidiRtl",
              "Language",
            ],
          },
        ],
      }}
      onInit={(editor) => {
        editor.ui.view.editable.element.style.height = "200px";
      }}
      onInstanceReady={function (event) {
        setImagesCrossorigin(event.editor);
      }}
      onReady={(editor) => {
        editor.editing.view.change((writer) => {
          writer.setStyle(
            "height",
            "250px",
            editor.editing.view.document.getRoot()
          );
        });
      }}
      onChange={(event, editor) => {
        const data = event.editor.getData();
        setImagesCrossorigin(event.editor);
        formik.setFieldValue(fieldName, data || " ");
      }}
      onBlur={(event, editor) => {
        const data = event.editor.getData();
        setImagesCrossorigin(event.editor);
        formik.setFieldValue(fieldName, data || " ");
      }}
      onFocus={(event, editor) => {
        const data = event.editor.getData();
        formik.setFieldValue(fieldName, data || " ");
      }}
    />
  );
};

export default MyCKEditor;

// import React, { useState } from "react";
// import { CKEditor } from "ckeditor4-react";
// import HtmlParser from "react-html-parser";

// function HtmlInputEditor({
//   editorState,
//   setEditorState,
//   isInvalid = false,
//   updateOptions,
// }) {
//   return (
//     <div className={"editor-static " + (isInvalid ? " is-invalid" : "")}>
//       <CKEditor
//         initData={HtmlParser(editorState)}
//         onChange={({ editor }) => {
//           if (updateOptions) {
//             updateOptions(editor.getData());
//             return;
//           }
//           setEditorState(editor.getData());
//         }}
//         onPaste={({ editor }) => {
//           setEditorState(editor.getData());
//         }}
//         onBlur={({ editor }) => {
//           setEditorState(editor.getData());
//         }}
//         readOnly={false}
//         onInstanceReady={({ editor }) => {
//           editor.setData(HtmlParser(editorState));
//         }}
//         config={{
//           allowedContent: true,
//           entities: false,
//           basicEntities: false,
//           entities_greek: false,
//           entities_latin: false,
//           entities_additional: "",
//           preset: "full",
//           extraPlugins: `codesnippet,forms,iframe,font,colordialog,colorbutton,embed,emoji,justify,bidi,exportpdf,templates,smiley,showblocks,selectall,scayt,find,entities,basicstyles,popup,uploadimage`,
//           font_names:
//             "default;Arial;Comic Sans MS;Courier New;Georgia;Lucida Sans Unicode;Tahoma;Times New Roman;Trebuchet MS;Verdana;Segeo UI Light;",
//         }}
//       />
//     </div>
//   );
// }

// export default HtmlInputEditor;
