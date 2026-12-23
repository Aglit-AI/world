import UIKit

/// A plain dark panel with one sentence and a Try again button, shown when the game cannot be loaded.
final class OfflineView: UIView {
    let message = UILabel()
    let retry = UIButton(type: .custom)

    override init(frame: CGRect) {
        super.init(frame: frame)
        backgroundColor = UIColor(red: 0.04, green: 0.05, blue: 0.07, alpha: 0.96)

        message.textColor = UIColor(white: 0.86, alpha: 1)
        message.font = .systemFont(ofSize: 17)
        message.numberOfLines = 0
        message.textAlignment = .left

        retry.setTitle("Try again", for: .normal)
        retry.setTitleColor(.white, for: .normal)
        retry.setTitleColor(UIColor(white: 1, alpha: 0.5), for: .highlighted)
        retry.titleLabel?.font = .systemFont(ofSize: 17, weight: .semibold)
        retry.layer.borderColor = UIColor(white: 1, alpha: 0.4).cgColor
        retry.layer.borderWidth = 1

        let stack = UIStackView(arrangedSubviews: [message, retry])
        stack.axis = .vertical
        stack.alignment = .leading
        stack.spacing = 20
        stack.translatesAutoresizingMaskIntoConstraints = false
        addSubview(stack)
        NSLayoutConstraint.activate([
            stack.centerXAnchor.constraint(equalTo: safeAreaLayoutGuide.centerXAnchor),
            stack.centerYAnchor.constraint(equalTo: safeAreaLayoutGuide.centerYAnchor),
            stack.widthAnchor.constraint(lessThanOrEqualToConstant: 420),
            stack.leadingAnchor.constraint(greaterThanOrEqualTo: safeAreaLayoutGuide.leadingAnchor, constant: 32),
            retry.heightAnchor.constraint(equalToConstant: 48),
            retry.widthAnchor.constraint(equalToConstant: 160),
        ])
    }

    required init?(coder: NSCoder) { fatalError("not used") }

    func show(_ text: String, retry canRetry: Bool) {
        message.text = text
        retry.isHidden = !canRetry
        isHidden = false
    }
}
